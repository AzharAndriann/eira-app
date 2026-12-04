import { useLocalSearchParams } from 'expo-router';
import { Check, Heart, Moon, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Button, Card, Face, IconButton, Label, Shell } from '../src/components/ui';
import { EXPRESSIONS, Expression } from '../src/lib/device';
import { useMochi } from '../src/store/mochi';
import { useTheme } from '../src/theme';
const descriptions: Record<Expression, string> = {
  neutral: 'Simply being here.',
  happy: 'A little burst of joy.',
  sad: 'Even little clouds pass.',
  angry: 'Big feelings, tiny friend.',
  sleepy: 'Dreaming of the stars.',
  surprised: 'Oh, what a lovely surprise!',
  blink: 'A wink, just for you.',
};
export default function Expressions() {
  const s = useMochi();
  const t = useTheme();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams();
  const [filter, setFilter] = useState(
    params.filter === 'favorites' ? 'Favorites' : 'All expressions',
  );
  const expressions =
    filter === 'Favorites' ? EXPRESSIONS.filter((e) => s.favorites.includes(e)) : EXPRESSIONS;
  return (
    <Shell
      title="A face for every feeling."
      subtitle="Choose a little expression. Make a big connection."
    >
      <Card
        style={{
          flexDirection: 'row',
          gap: 22,
          alignItems: 'center',
          padding: 25,
          marginBottom: 25,
        }}
      >
        <View
          style={{
            width: 110,
            height: 92,
            borderRadius: 28,
            backgroundColor: '#211B33',
            borderWidth: 5,
            borderColor: t.tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Face expression={s.settings.sleeping ? 'sleepy' : s.status.expression} size={100} dark />
        </View>
        <View style={{ flex: 1 }}>
          <Label muted style={{ fontSize: 9, letterSpacing: 1.5 }}>
            OLED PREVIEW {s.demo ? '· DEMO' : ''}
          </Label>
          <Label
            style={{ fontSize: 23, fontWeight: '700', textTransform: 'capitalize', marginTop: 4 }}
          >
            {s.settings.sleeping ? 'Sleep mode' : s.status.expression}
          </Label>
          <Label muted style={{ fontSize: 11, marginTop: 4 }}>
            {s.settings.sleeping
              ? 'Wake Mochi to change expressions.'
              : descriptions[s.status.expression]}
          </Label>
        </View>
      </Card>
      {s.settings.sleeping && (
        <Button
          icon={Moon}
          onPress={() => void s.command('sleep', false)}
          loading={s.busy}
          style={{ marginBottom: 20 }}
        >
          Wake up, {s.name}
        </Button>
      )}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 23 }}>
        {['All expressions', 'Favorites'].map((value) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: filter === value }}
            key={value}
            onPress={() => setFilter(value)}
            style={{
              backgroundColor: filter === value ? t.purple : t.card,
              borderRadius: 25,
              paddingVertical: 10,
              paddingHorizontal: 18,
              flexDirection: 'row',
              gap: 7,
              alignItems: 'center',
            }}
          >
            {value === 'Favorites' && (
              <Heart size={13} color={filter === value ? '#fff' : t.muted} />
            )}
            <Label style={{ fontSize: 12, color: filter === value ? '#fff' : t.muted }}>
              {value}
            </Label>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {expressions.map((expression) => (
          <View
            key={expression}
            style={{
              width: width >= 1200 ? '31.5%' : width >= 650 && width < 1000 ? '31.5%' : '47.5%',
            }}
          >
            <Card
              style={{
                padding: 14,
                backgroundColor: s.status.expression === expression ? t.tint : t.card,
                borderColor: s.status.expression === expression ? t.purple + '66' : t.line,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View style={{ width: 20 }}>
                  {s.status.expression === expression && <Check size={17} color={t.purple} />}
                </View>
                <IconButton
                  icon={Heart}
                  label={`${s.favorites.includes(expression) ? 'Unfavorite' : 'Favorite'} ${expression}`}
                  selected={s.favorites.includes(expression)}
                  onPress={() => s.toggleFavorite(expression)}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Set ${expression} expression`}
                disabled={s.busy || s.settings.sleeping}
                onPress={() => void s.command('expression', expression)}
                style={({ pressed }) => ({
                  alignItems: 'center',
                  paddingBottom: 14,
                  opacity: s.settings.sleeping ? 0.35 : pressed ? 0.65 : 1,
                })}
              >
                <Face expression={expression} size={105} />
                <Label style={{ textTransform: 'capitalize', fontWeight: '600', marginTop: 8 }}>
                  {expression}
                </Label>
                <Label muted style={{ fontSize: 10, marginTop: 4, textAlign: 'center' }}>
                  {descriptions[expression]}
                </Label>
              </Pressable>
            </Card>
          </View>
        ))}
      </View>
      {expressions.length === 0 && (
        <Card style={{ alignItems: 'center', padding: 35 }}>
          <Heart size={28} color={t.purple} />
          <Label style={{ fontWeight: '600', marginTop: 13 }}>
            Keep your favorite little faces here.
          </Label>
          <Label muted style={{ fontSize: 12, marginTop: 6, textAlign: 'center' }}>
            Tap the heart on any expression to save it.
          </Label>
        </Card>
      )}
      <Card style={{ marginTop: 25, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <Sparkles color={t.purple} size={22} />
        <View style={{ flex: 1 }}>
          <Label style={{ fontWeight: '600', fontSize: 13 }}>
            Let Mochi be a little spontaneous.
          </Label>
          <Label muted style={{ fontSize: 11, marginTop: 4 }}>
            Automatic mode cycles expressions on your robot.
          </Label>
        </View>
        <Button
          secondary
          loading={s.busy}
          onPress={() => void s.command('mode', s.settings.mode === 'auto' ? 'manual' : 'auto')}
        >
          {s.settings.mode === 'auto' ? 'Use manual' : 'Try auto'}
        </Button>
      </Card>
    </Shell>
  );
}
