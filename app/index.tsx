import { router } from 'expo-router';
import {
  ArrowUpRight,
  ChevronRight,
  Heart,
  Moon,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Wifi,
  Zap,
} from 'lucide-react-native';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  Card,
  Character,
  Face,
  IconButton,
  Label,
  SectionTitle,
  Shell,
} from '../src/components/ui';
import { useMochi } from '../src/store/mochi';
import { useTheme } from '../src/theme';

export default function Home() {
  const t = useTheme();
  const s = useMochi();
  const { width } = useWindowDimensions();
  const wide = width >= 1150;
  const active = s.settings.sleeping ? 'sleepy' : s.status.expression;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <Shell
      title={`Hello, ${s.owner || 'friend'}! 👋`}
      subtitle={`${greeting}. Let’s make today a little brighter.`}
      greeting
    >
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 22 }}>
        <View style={{ flex: wide ? 1.45 : undefined, minWidth: 0 }}>
          <View
            style={{
              height: wide ? 406 : 366,
              borderRadius: 30,
              backgroundColor: '#E8DDF9',
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#DDD1F1',
            }}
          >
            <Character
              style={{ position: 'absolute', width: '100%', height: '100%', bottom: -20 }}
            />
            <View style={{ position: 'absolute', top: 24, left: 25 }}>
              <Label
                style={{ fontSize: 10, color: '#80649F', letterSpacing: 1.8, fontWeight: '600' }}
              >
                YOUR DAILY DOSE OF HAPPY
              </Label>
              <Label
                style={{
                  fontSize: 27,
                  lineHeight: 34,
                  fontWeight: '700',
                  letterSpacing: -0.9,
                  color: '#3B2D54',
                  marginTop: 9,
                }}
              >
                Little companion.{`\n`}Big feelings.
              </Label>
            </View>
            <View style={{ position: 'absolute', top: 23, right: 22 }}>
              <IconButton
                icon={Heart}
                selected={s.favorites.includes(s.status.expression)}
                label="Favorite current expression"
                onPress={() => s.toggleFavorite(s.status.expression)}
              />
            </View>
            <View
              style={{
                position: 'absolute',
                bottom: 18,
                left: 20,
                right: 20,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  gap: 11,
                  alignItems: 'center',
                  backgroundColor: '#FFFFFFCF',
                  padding: 11,
                  paddingRight: 20,
                  borderRadius: 19,
                  borderWidth: 1,
                  borderColor: '#FFFFFFD9',
                }}
              >
                <View
                  style={{
                    width: 37,
                    height: 37,
                    backgroundColor: '#EAE1F5',
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Face size={42} />
                </View>
                <View>
                  <Label style={{ fontSize: 14, fontWeight: '700', color: '#3B2D54' }}>
                    {s.name}
                  </Label>
                  <Label style={{ fontSize: 10, color: '#88769E', lineHeight: 15 }}>
                    {s.demo
                      ? 'Your demo companion'
                      : s.connection === 'connected'
                        ? 'Here with you'
                        : 'Waiting to connect'}
                  </Label>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Control Mochi"
                onPress={() => router.push('/device')}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  backgroundColor: '#FFFFFFB8',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowUpRight size={20} color="#80649F" />
              </Pressable>
            </View>
          </View>
        </View>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Card style={{ padding: 21 }}>
            <SectionTitle title="A little mood check" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
              <View
                style={{
                  width: 72,
                  height: 66,
                  backgroundColor: t.tint,
                  borderRadius: 23,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Face expression={active} size={71} />
              </View>
              <View style={{ flex: 1 }}>
                <Label style={{ fontSize: 17, fontWeight: '700', textTransform: 'capitalize' }}>
                  Feeling {active} <Label style={{ color: t.purple }}>♡</Label>
                </Label>
                <Label muted style={{ fontSize: 12, marginTop: 2 }}>
                  {s.settings.sleeping
                    ? 'Recharging for more little adventures.'
                    : 'A little smile looks good on us.'}
                </Label>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                gap: 6,
                alignItems: 'center',
                marginTop: 19,
                borderTopColor: t.line,
                borderTopWidth: 1,
                paddingTop: 14,
              }}
            >
              <Sparkles size={13} color={t.purple} />
              <Label muted style={{ fontSize: 10 }}>
                {s.settings.mode === 'auto'
                  ? 'Automatic expressions are on'
                  : 'You’re choosing the little moments'}
              </Label>
            </View>
          </Card>
          <Card style={{ padding: 21 }}>
            <SectionTitle title="Make it a moment" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[
                { label: 'Expressions', icon: Smile, route: '/expressions' },
                { label: 'Device', icon: SlidersHorizontal, route: '/device' },
                { label: s.settings.sleeping ? 'Wake up' : 'Sleep time', icon: Moon },
              ].map(({ label, icon: Icon, route }) => (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  disabled={!route && s.busy}
                  onPress={() =>
                    route
                      ? router.push(route as '/device')
                      : void s.command('sleep', !s.settings.sleeping)
                  }
                  style={({ pressed }) => ({
                    flex: 1,
                    backgroundColor: t.bg,
                    borderRadius: 19,
                    alignItems: 'center',
                    paddingVertical: 14,
                    gap: 9,
                    opacity: pressed ? 0.65 : 1,
                  })}
                >
                  <View
                    style={{
                      backgroundColor: t.tint,
                      width: 39,
                      height: 39,
                      borderRadius: 14,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icon size={20} color={t.purple} />
                  </View>
                  <Label style={{ fontSize: 10, fontWeight: '500' }}>{label}</Label>
                </Pressable>
              ))}
            </View>
          </Card>
        </View>
      </View>
      <View style={{ marginTop: 28 }}>
        <SectionTitle
          title="A face for every feeling"
          action="Explore all"
          onPress={() => router.push('/expressions')}
        />
        <View style={{ flexDirection: 'row', gap: 11 }}>
          {(['happy', 'neutral', 'sleepy', 'surprised'] as const).map((expression) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Set ${expression} expression`}
              accessibilityState={{ selected: s.status.expression === expression }}
              disabled={s.busy || s.settings.sleeping}
              key={expression}
              onPress={() => void s.command('expression', expression)}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: 'center',
                paddingVertical: width < 500 ? 13 : 17,
                borderRadius: 22,
                backgroundColor: s.status.expression === expression ? t.tint : t.card,
                borderColor: s.status.expression === expression ? t.purple + '66' : t.line,
                borderWidth: 1,
                opacity: s.settings.sleeping ? 0.45 : pressed ? 0.65 : 1,
              })}
            >
              <Face expression={expression} size={width < 500 ? 62 : 74} />
              <Label
                style={{
                  fontSize: 11,
                  marginTop: 3,
                  textTransform: 'capitalize',
                  color: s.status.expression === expression ? t.purple : t.muted,
                  fontWeight: '600',
                }}
              >
                {expression}
              </Label>
              {s.status.expression === expression && (
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: t.purple,
                    marginTop: 7,
                  }}
                />
              )}
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: width >= 1150 ? 'row' : 'column', gap: 20, marginTop: 24 }}>
        <Card
          style={{
            flex: 1,
            backgroundColor: t.tint,
            borderColor: 'transparent',
            flexDirection: 'row',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <View
            style={{
              backgroundColor: t.card,
              width: 45,
              height: 45,
              borderRadius: 17,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Wifi size={21} color={t.purple} />
          </View>
          <View style={{ flex: 1 }}>
            <Label style={{ fontSize: 14, fontWeight: '600' }}>
              {s.demo
                ? 'Ready to meet the real Mochi?'
                : s.connection === 'connected'
                  ? 'Your little connection is strong.'
                  : 'Let’s reconnect with Mochi.'}
            </Label>
            <Label muted style={{ fontSize: 11, marginTop: 4 }}>
              {s.demo
                ? 'Connect your robot and bring these feelings to life.'
                : s.connection === 'connected'
                  ? `Local Wi-Fi · ${s.address}`
                  : 'Same Wi-Fi. A little IP. You’re all set.'}
            </Label>
          </View>
          <IconButton
            icon={ChevronRight}
            label="Connect your device"
            onPress={() => router.push('/device')}
          />
        </Card>
        <Card style={{ flex: 0.75 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 8 }}>
            <Zap size={15} color={t.purple} />
            <Label style={{ fontSize: 13, fontWeight: '600' }}>Little moments</Label>
          </View>
          <Label muted style={{ fontSize: 11 }}>
            {s.activity[0]?.title || 'Your next little moment starts with a smile.'}
          </Label>
          <Label muted style={{ fontSize: 10, marginTop: 4 }}>
            {s.activity[0]
              ? new Date(s.activity[0].time).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Pick an expression to say hello.'}
          </Label>
        </Card>
      </View>
    </Shell>
  );
}
