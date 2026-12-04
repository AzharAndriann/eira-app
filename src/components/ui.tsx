import { Link, router, usePathname } from 'expo-router';
import {
  ArrowUpRight,
  ChevronRight,
  Heart,
  Home,
  Settings,
  SlidersHorizontal,
  Smile,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { PropsWithChildren, useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Expression } from '../lib/device';
import { useMochi } from '../store/mochi';
import { useTheme } from '../theme';

export function Label({
  children,
  style,
  muted = false,
}: PropsWithChildren<{ style?: StyleProp<TextStyle>; muted?: boolean }>) {
  const t = useTheme();
  return (
    <Text
      style={[
        {
          color: muted ? t.muted : t.text,
          fontSize: 14,
          lineHeight: 21,
          fontFamily: Platform.OS === 'ios' ? 'System' : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.card,
          borderRadius: 26,
          padding: 23,
          borderColor: t.line,
          borderWidth: 1,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Button({
  children,
  onPress,
  secondary = false,
  disabled = false,
  loading = false,
  icon: Icon,
  style,
}: PropsWithChildren<{
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  style?: StyleProp<ViewStyle>;
}>) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 51,
          paddingHorizontal: 20,
          paddingVertical: 13,
          gap: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 17,
          backgroundColor: secondary ? t.tint : t.purple,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? t.purple : '#fff'} />
      ) : Icon ? (
        <Icon size={19} color={secondary ? t.purple : '#fff'} />
      ) : null}
      <Label style={{ fontWeight: '600', color: secondary ? t.purple : '#fff' }}>{children}</Label>
    </Pressable>
  );
}
export function IconButton({
  icon: Icon,
  onPress,
  label,
  selected = false,
}: {
  icon: LucideIcon;
  onPress: () => void;
  label: string;
  selected?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? t.tint : t.card,
        borderColor: t.line,
        borderWidth: 1,
        borderRadius: 15,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon size={20} color={t.purple} fill={selected && Icon === Heart ? t.purple : 'none'} />
    </Pressable>
  );
}
export function SectionTitle({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 17,
        gap: 10,
      }}
    >
      <Label style={{ fontSize: 18, fontWeight: '700', letterSpacing: -0.4 }}>{title}</Label>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={{ flexDirection: 'row', gap: 4, alignItems: 'center', paddingVertical: 6 }}
        >
          <Label style={{ color: t.purple, fontSize: 12, fontWeight: '600' }}>{action}</Label>
          <ChevronRight size={14} color={t.purple} />
        </Pressable>
      )}
    </View>
  );
}
export function StatusPill() {
  const t = useTheme();
  const demo = useMochi((s) => s.demo);
  const connection = useMochi((s) => s.connection);
  const color = demo ? t.purple : connection === 'connected' ? t.green : t.muted;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: t.card,
        borderRadius: 20,
        paddingVertical: 7,
        paddingHorizontal: 12,
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <Label style={{ fontSize: 11, color, fontWeight: '600' }}>
        {demo
          ? 'Demo mode'
          : connection === 'connected'
            ? 'Connected'
            : connection === 'connecting'
              ? 'Connecting…'
              : 'Disconnected'}
      </Label>
    </View>
  );
}
export function Face({
  expression = 'happy',
  size = 76,
  dark = false,
}: {
  expression?: Expression;
  size?: number;
  dark?: boolean;
}) {
  const t = useTheme();
  const stroke = dark ? '#D4BEFF' : t.purple;
  const eyePaths: Record<Expression, string[]> = {
    happy: ['M25 45 Q33 28 41 45', 'M59 45 Q67 28 75 45'],
    neutral: ['M27 40 L38 40', 'M62 40 L73 40'],
    sad: ['M25 42 Q33 32 41 38', 'M59 38 Q67 32 75 42'],
    angry: ['M25 32 L41 40', 'M59 40 L75 32'],
    sleepy: ['M25 38 Q33 48 41 38', 'M59 38 Q67 48 75 38'],
    surprised: [],
    blink: ['M25 40 L41 40', 'M59 40 Q67 28 75 40'],
  };
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 100 80">
      {expression === 'surprised' ? (
        <>
          <Ellipse cx="33" cy="37" rx="6" ry="9" fill={stroke} />
          <Ellipse cx="67" cy="37" rx="6" ry="9" fill={stroke} />
          <Circle cx="50" cy="57" r="5" stroke={stroke} strokeWidth="3" fill="none" />
        </>
      ) : (
        <>
          {eyePaths[expression].map((d, i) => (
            <Path key={i} d={d} fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          ))}
          <Path
            d={
              expression === 'sad' || expression === 'angry'
                ? 'M44 58 Q50 51 56 58'
                : expression === 'neutral' || expression === 'sleepy'
                  ? 'M46 56 L54 56'
                  : 'M44 54 Q50 62 56 54'
            }
            fill="none"
            stroke={stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
    </Svg>
  );
}
export function Character({ style }: { style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (!reduced)
      y.value = withRepeat(
        withTiming(-7, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
  }, [reduced, y]);
  const animation = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View style={[{ overflow: 'hidden' }, style, animation]}>
      <Image
        accessibilityLabel="Mochi, a friendly white robot with glowing lavender eyes"
        source={require('../../assets/mochi-hero.png')}
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
      />
    </Animated.View>
  );
}
const nav = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/expressions', label: 'Expressions', icon: Smile },
  { path: '/device', label: 'Device', icon: SlidersHorizontal },
  { path: '/settings', label: 'Settings', icon: Settings },
] as const;
export function Shell({
  children,
  title,
  subtitle,
  greeting = false,
}: PropsWithChildren<{ title: string; subtitle: string; greeting?: boolean }>) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const error = useMochi((s) => s.error);
  const notice = useMochi((s) => s.notice);
  const clear = useMochi((s) => s.clearFeedback);
  useEffect(() => {
    if (notice) {
      const timeout = setTimeout(clear, 4500);
      return () => clearTimeout(timeout);
    }
  }, [notice, clear]);
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: t.bg }}>
      {desktop && (
        <View
          style={{
            width: 226,
            padding: 28,
            borderRightWidth: 1,
            borderRightColor: t.line,
            backgroundColor: t.nav,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
              marginBottom: 54,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                backgroundColor: t.tint,
                borderRadius: 13,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={22} color={t.purple} />
            </View>
            <Label style={{ fontSize: 26, fontWeight: '700', letterSpacing: -1 }}>
              mochi<Label style={{ color: t.purple }}>.</Label>
            </Label>
          </View>
          <Label
            muted
            style={{ fontSize: 10, letterSpacing: 2, marginBottom: 18, paddingLeft: 12 }}
          >
            YOUR LITTLE WORLD
          </Label>
          {nav.map(({ path, label, icon: Icon }) => (
            <Link key={path} href={path} asChild>
              <Pressable
                accessibilityRole="link"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 13,
                  padding: 15,
                  borderRadius: 15,
                  marginBottom: 9,
                  backgroundColor: pathname === path ? t.tint : 'transparent',
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Icon size={19} color={pathname === path ? t.purple : t.muted} />
                <Label
                  style={{
                    color: pathname === path ? t.purple : t.muted,
                    fontWeight: pathname === path ? '700' : '500',
                    fontSize: 13,
                  }}
                >
                  {label}
                </Label>
              </Pressable>
            </Link>
          ))}
          <View style={{ flex: 1, minHeight: 55 }} />
          <View
            style={{
              backgroundColor: t.bg,
              borderRadius: 22,
              padding: 16,
              alignItems: 'center',
              gap: 9,
            }}
          >
            <Face size={60} />
            <Label style={{ fontWeight: '600', fontSize: 12 }}>A little friend,</Label>
            <Label muted style={{ fontSize: 11, textAlign: 'center', marginTop: -7 }}>
              always by your side.
            </Label>
            <Link href="/welcome" asChild>
              <Pressable accessibilityRole="link" style={{ padding: 8 }}>
                <Label style={{ color: t.purple, fontSize: 11 }}>
                  Meet Mochi <ArrowUpRight size={11} color={t.purple} />
                </Label>
              </Pressable>
            </Link>
          </View>
          <Label muted style={{ fontSize: 10, textAlign: 'center', marginTop: 21 }}>
            Made for little moments ♡
          </Label>
        </View>
      )}
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingTop: Math.max(insets.top, desktop ? 43 : 26),
            paddingHorizontal: desktop ? 45 : 23,
            paddingBottom: desktop ? 35 : 108,
            width: '100%',
            maxWidth: 1280,
            alignSelf: 'center',
          }}
          showsVerticalScrollIndicator={false}
        >
          {!desktop && (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 25,
              }}
            >
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Sparkles size={19} color={t.purple} />
                <Label style={{ fontWeight: '700', fontSize: 21, letterSpacing: -0.8 }}>
                  mochi.
                </Label>
              </View>
              <StatusPill />
            </View>
          )}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: desktop ? 30 : 23,
              gap: 15,
            }}
          >
            <View style={{ flex: 1 }}>
              {greeting && (
                <Label muted style={{ fontSize: 11, letterSpacing: 1.8, marginBottom: 8 }}>
                  A LITTLE JOY, EVERY DAY
                </Label>
              )}
              <Label
                style={{
                  fontSize: desktop ? 32 : 28,
                  fontWeight: '700',
                  lineHeight: desktop ? 42 : 36,
                  letterSpacing: -1.2,
                }}
              >
                {title}
              </Label>
              <Label muted style={{ marginTop: 6, fontSize: 13 }}>
                {subtitle}
              </Label>
            </View>
            {desktop ? (
              <StatusPill />
            ) : (
              <IconButton
                icon={Heart}
                label="Your favorite expressions"
                onPress={() => router.push('/expressions?filter=favorites')}
              />
            )}
          </View>
          {children}
          <View style={{ alignItems: 'center', marginTop: 29 }}>
            <Label muted style={{ fontSize: 10, letterSpacing: 0.3 }}>
              Just you, Mochi, and a little connection. <Heart size={10} color={t.muted} />
            </Label>
          </View>
        </ScrollView>
        {(error || notice) && (
          <View
            accessibilityRole="alert"
            style={{
              position: 'absolute',
              bottom: desktop ? 25 : 92 + insets.bottom,
              left: 22,
              right: 22,
              maxWidth: 600,
              alignSelf: 'center',
              backgroundColor: error ? '#FFF0F1' : t.card,
              borderColor: error ? '#F3CBD2' : t.line,
              borderWidth: 1,
              borderRadius: 17,
              padding: 15,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 9,
              boxShadow: '0 8px 30px #30204c15',
            }}
          >
            <Label style={{ flex: 1, fontSize: 12, color: error ? '#9B3F52' : t.text }}>
              {error || notice}
            </Label>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss message"
              onPress={clear}
              style={{ padding: 7 }}
            >
              <X size={16} color={t.muted} />
            </Pressable>
          </View>
        )}
        {!desktop && (
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              paddingBottom: Math.max(insets.bottom, 13),
              paddingTop: 13,
              flexDirection: 'row',
              backgroundColor: t.nav,
              borderTopColor: t.line,
              borderTopWidth: 1,
            }}
          >
            {nav.map(({ path, label, icon: Icon }) => (
              <Link key={path} href={path} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={label}
                  style={{ flex: 1, alignItems: 'center', gap: 5 }}
                >
                  <Icon
                    size={22}
                    color={pathname === path ? t.purple : t.muted}
                    strokeWidth={pathname === path ? 2.3 : 1.7}
                  />
                  <Label
                    style={{
                      color: pathname === path ? t.purple : t.muted,
                      fontSize: 10,
                      fontWeight: pathname === path ? '700' : '400',
                    }}
                  >
                    {label}
                  </Label>
                </Pressable>
              </Link>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
