import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { EXPRESSIONS } from '../src/lib/device';
import '../global.css';
import { useMochi } from '../src/store/mochi';

export default function Layout() {
  const theme = useMochi((s) => s.theme);
  const demo = useMochi((s) => s.demo);
  const mode = useMochi((s) => s.settings.mode);
  const sleeping = useMochi((s) => s.settings.sleeping);
  const speed = useMochi((s) => s.settings.speed);
  useEffect(() => {
    if (!demo || mode !== 'auto' || sleeping) return;
    const timer = setInterval(
      () => {
        const current = useMochi.getState();
        const next = (EXPRESSIONS.indexOf(current.status.expression) + 1) % EXPRESSIONS.length;
        useMochi.setState({ status: { expression: EXPRESSIONS[next] } });
      },
      6500 - speed * 700,
    );
    return () => clearInterval(timer);
  }, [demo, mode, sleeping, speed]);
  useEffect(() => {
    let polling = false;
    const poll = async () => {
      if (polling || AppState.currentState === 'background') return;
      polling = true;
      try {
        await useMochi.getState().poll();
      } finally {
        polling = false;
      }
    };
    const timer = setInterval(poll, 5000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void poll();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme === 'dark' ? '#171422' : '#F6F4FC' },
          animation: 'fade',
        }}
      />
    </SafeAreaProvider>
  );
}
