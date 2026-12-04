import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  Command,
  DEFAULT_SETTINGS,
  DeviceSettings,
  DeviceStatus,
  Expression,
  deviceRequest,
  normalizeAddress,
  parseSettings,
  parseStatus,
} from '../lib/device';

type Activity = { id: number; title: string; time: number };
type State = {
  name: string;
  owner: string;
  address: string;
  demo: boolean;
  theme: 'light' | 'dark';
  favorites: Expression[];
  settings: DeviceSettings;
  status: DeviceStatus;
  connection: 'disconnected' | 'connecting' | 'connected';
  reconnect: boolean;
  busy: boolean;
  error: string | null;
  notice: string | null;
  activity: Activity[];
  preferences: (values: Partial<Pick<State, 'name' | 'owner' | 'theme'>>) => void;
  toggleFavorite: (expression: Expression) => void;
  setDemo: (value: boolean) => void;
  connect: (address?: string) => Promise<boolean>;
  disconnect: () => void;
  poll: () => Promise<void>;
  command: (command: Command, value?: unknown) => Promise<boolean>;
  clearFeedback: () => void;
  reset: () => Promise<void>;
};
let generation = 0;
export const useMochi = create<State>()(
  persist(
    (set, get) => ({
      name: 'Mochi',
      owner: 'Andrian',
      address: '192.168.4.1',
      demo: true,
      theme: 'light',
      favorites: ['happy', 'sleepy', 'blink'],
      settings: { ...DEFAULT_SETTINGS },
      status: { expression: 'happy' },
      connection: 'disconnected',
      reconnect: false,
      busy: false,
      error: null,
      notice: null,
      activity: [],
      preferences: (values) => set(values),
      toggleFavorite: (expression) =>
        set((s) => ({
          favorites: s.favorites.includes(expression)
            ? s.favorites.filter((e) => e !== expression)
            : [...s.favorites, expression],
        })),
      setDemo: (demo) => {
        generation++;
        set({
          demo,
          connection: 'disconnected',
          reconnect: false,
          busy: false,
          error: null,
          notice: demo ? 'Demo mode is ready. Your robot is not connected.' : null,
          status: { expression: 'happy' },
          settings: { ...DEFAULT_SETTINGS },
        });
      },
      connect: async (address) => {
        if (get().busy || get().connection === 'connecting') return false;
        const attempt = ++generation;
        let normalized: string;
        try {
          normalized = normalizeAddress(address ?? get().address);
        } catch (error) {
          set({ error: (error as Error).message });
          return false;
        }
        set({ demo: false, connection: 'connecting', reconnect: false, error: null, notice: null });
        try {
          const status = parseStatus(await deviceRequest(normalized, 'status'));
          const settings = parseSettings(await deviceRequest(normalized, 'settings'));
          if (generation !== attempt) return false;
          set({
            address: normalized.replace('http://', ''),
            status,
            settings,
            connection: 'connected',
            reconnect: true,
            notice: 'You and Mochi are connected.',
            activity: [
              { id: Date.now(), title: 'Connected to Mochi', time: Date.now() },
              ...get().activity,
            ].slice(0, 12),
          });
          return true;
        } catch (error) {
          if (generation === attempt)
            set({ connection: 'disconnected', error: (error as Error).message });
          return false;
        }
      },
      disconnect: () => {
        generation++;
        set({
          connection: 'disconnected',
          reconnect: false,
          busy: false,
          notice: 'Mochi has been disconnected.',
        });
      },
      poll: async () => {
        const s = get();
        if (s.demo || !s.reconnect || s.busy || s.connection === 'connecting') return;
        const attempt = generation;
        try {
          const status = parseStatus(await deviceRequest(s.address, 'status'));
          const settings = parseSettings(await deviceRequest(s.address, 'settings'));
          if (attempt === generation && !get().busy)
            set({ status, settings, connection: 'connected', error: null });
        } catch {
          if (attempt === generation && !get().busy)
            set({ connection: 'disconnected', error: 'Connection lost. Reconnecting to Mochi…' });
        }
      },
      command: async (command, value) => {
        const s = get();
        if (s.busy) return false;
        if (!s.demo && s.connection !== 'connected') {
          set({ error: 'Connect to your Mochi first, or explore in demo mode.' });
          return false;
        }
        const attempt = ++generation;
        const payload =
          command === 'sleep'
            ? { enabled: value }
            : command === 'restart'
              ? {}
              : { [command]: value };
        set({ busy: true, error: null, notice: null });
        try {
          if (!s.demo) await deviceRequest(s.address, command, payload);
          if (attempt !== generation) return false;
          const settings = { ...get().settings };
          const status = { ...get().status };
          if (command === 'expression') {
            status.expression = value as Expression;
            settings.mode = 'manual';
          }
          if (command === 'brightness') settings.brightness = value as number;
          if (command === 'speed') settings.speed = value as number;
          if (command === 'mode') settings.mode = value as DeviceSettings['mode'];
          if (command === 'sleep') settings.sleeping = value as boolean;
          const title =
            command === 'expression'
              ? `Feeling ${value}`
              : command === 'sleep'
                ? value
                  ? 'Time for a little rest'
                  : 'Mochi is awake'
                : command === 'restart'
                  ? 'Restart requested'
                  : `${command[0].toUpperCase() + command.slice(1)} updated`;
          set({
            settings,
            status,
            notice: `${s.demo ? 'Demo · ' : ''}${title}`,
            activity: [{ id: Date.now(), title, time: Date.now() }, ...get().activity].slice(0, 12),
            ...(command === 'restart' && !s.demo
              ? { connection: 'disconnected', reconnect: true }
              : {}),
          });
          return true;
        } catch (error) {
          if (attempt === generation)
            set({
              error: (error as Error).message,
              ...(!s.demo ? { connection: 'disconnected', reconnect: true } : {}),
            });
          return false;
        } finally {
          if (attempt === generation) set({ busy: false });
        }
      },
      clearFeedback: () => set({ error: null, notice: null }),
      reset: async () => {
        // Reset device values through the same acknowledged REST commands.
        for (const [command, value] of [
          ['brightness', 75],
          ['speed', 3],
          ['mode', 'manual'],
          ['sleep', false],
        ] as const) {
          if (!(await get().command(command, value))) return;
        }
        set({
          name: 'Mochi',
          favorites: ['happy', 'sleepy', 'blink'],
          notice: 'Default settings restored.',
        });
      },
    }),
    {
      name: 'mochi-companion-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        name: s.name,
        owner: s.owner,
        address: s.address,
        favorites: s.favorites,
        theme: s.theme,
        settings: s.settings,
      }),
    },
  ),
);
